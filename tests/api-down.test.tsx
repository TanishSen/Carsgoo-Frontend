import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocationSelectorModal } from "@/components/LocationSelectorModal";
import { AuthProvider } from "@/contexts/AuthContext";
import { LocationProvider } from "@/contexts/LocationContext";
import { carsApi, citiesApi, type City } from "@/lib/api";
import Vehicles from "@/pages/Vehicles";

const pune = { id: "1", name: "Pune", slug: "pune", active: true, vehicleCount: 3 } as City;

const show = (page: JSX.Element) =>
  render(
    <AuthProvider>
      <LocationProvider>
        <MemoryRouter>{page}</MemoryRouter>
      </LocationProvider>
    </AuthProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("says that the cars can't be loaded, and tries again", async () => {
  vi.spyOn(citiesApi, "getAll").mockResolvedValue([pune]);
  vi.spyOn(carsApi, "getAll").mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce([]);
  show(<Vehicles />);
  expect((await screen.findByRole("alert")).textContent).toContain("We can't load the cars right now.");
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("No vehicles available at the moment.")).toBeTruthy();
});

it("lets people reload the cities", async () => {
  vi.spyOn(citiesApi, "getAll").mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce([pune]);
  show(<LocationSelectorModal open onOpenChange={() => {}} />);
  await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Pune")).toBeTruthy();
});

it("doesn't open by itself when there are no cities to choose", async () => {
  const load = vi.spyOn(citiesApi, "getAll").mockRejectedValue(new Error("timeout"));
  show(<LocationSelectorModal open onOpenChange={() => {}} whenLoaded />);
  await vi.waitFor(() => expect(load).toHaveBeenCalled());
  expect(screen.queryByRole("dialog")).toBeNull();
});
