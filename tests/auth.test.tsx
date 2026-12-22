import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosResponse } from "axios";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RequireRole } from "@/components/RequireRole";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { authApi, authToken, SESSION_EXPIRED, type Role, type User } from "@/lib/api";
import Login from "@/pages/Login";

const account = (role: Role): User => ({
  id: "1",
  email: "asha@example.com",
  role,
  firstName: "Asha",
  lastName: "Rao",
  phone: null,
});

const Bookings = () => (
  <>
    <h1>My bookings</h1>
    <button onClick={useAuth().logout}>Log out</button>
  </>
);

const open = (path: string) =>
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<RequireRole roles={["CUSTOMER"]}><Bookings /></RequireRole>} />
          <Route path="/dashboard/admin" element={<RequireRole roles={["ADMIN"]}><h1>Admin</h1></RequireRole>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );

const logIn = async () => {
  await userEvent.type(screen.getByLabelText("Email"), "asha@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "a long password");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
};

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("accounts", () => {
  it("asks for a login, then returns to the page that was requested", async () => {
    const login = vi.spyOn(authApi, "login").mockResolvedValue({ accessToken: "token", user: account("CUSTOMER") });
    open("/dashboard");
    await logIn();
    expect(await screen.findByRole("heading", { name: "My bookings" })).toBeTruthy();
    expect(login).toHaveBeenCalledWith("asha@example.com", "a long password");
    expect(authToken.get()).toBe("token");
  });

  it("shows why a login failed and lets the person try again", async () => {
    const response = { status: 401, data: { message: "Wrong email or password" } } as AxiosResponse;
    vi.spyOn(authApi, "login").mockRejectedValue(new AxiosError("401", undefined, undefined, undefined, response));
    open("/login");
    await logIn();
    expect((await screen.findByRole("alert")).textContent).toBe("Wrong email or password");
    expect(screen.getByRole("button", { name: "Log in" }).hasAttribute("disabled")).toBe(false);
    expect(authToken.get()).toBeNull();
  });

  it("creates an account", async () => {
    const register = vi.spyOn(authApi, "register").mockResolvedValue({ accessToken: "t", user: account("CUSTOMER") });
    open("/login");
    await userEvent.click(screen.getByRole("button", { name: "Create an account" }));
    await userEvent.type(screen.getByLabelText("First name"), "Asha");
    await userEvent.type(screen.getByLabelText("Last name"), "Rao");
    await userEvent.type(screen.getByLabelText("Email"), "asha@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "a long password");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { name: "My bookings" })).toBeTruthy();
    expect(register).toHaveBeenCalledWith(expect.objectContaining({ firstName: "Asha", phone: undefined }));
  });

  it("restores a saved session, and keeps customers out of the admin page", async () => {
    authToken.set("saved");
    vi.spyOn(authApi, "me").mockResolvedValue(account("CUSTOMER"));
    open("/dashboard/admin");
    expect(await screen.findByRole("heading", { name: "My bookings" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Admin" })).toBeNull();
  });

  it("returns to the login page after logging out or when the session expires", async () => {
    authToken.set("saved");
    vi.spyOn(authApi, "me").mockResolvedValue(account("CUSTOMER"));
    open("/dashboard");
    await userEvent.click(await screen.findByRole("button", { name: "Log out" }));
    expect(await screen.findByRole("button", { name: "Log in" })).toBeTruthy();
    expect(authToken.get()).toBeNull();
    cleanup();

    authToken.set("saved");
    open("/dashboard");
    await screen.findByRole("heading", { name: "My bookings" });
    window.dispatchEvent(new Event(SESSION_EXPIRED));
    expect(await screen.findByRole("button", { name: "Log in" })).toBeTruthy();
  });
});
