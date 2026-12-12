import { render } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "@tanstack/react-router";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: vi.fn() }));

const mockedUseAuth = vi.mocked(useAuth);
const mockedUseNavigate = vi.mocked(useNavigate);

describe("ProtectedRoute", () => {
  beforeEach(() => {
    mockedUseNavigate.mockReturnValue(vi.fn());
  });

  it("redirects signed-out visitors to login", () => {
    const navigate = vi.fn();
    mockedUseNavigate.mockReturnValue(navigate);
    mockedUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    });
    render(
      <ProtectedRoute>
        <p>private content</p>
      </ProtectedRoute>,
    );
    expect(navigate).toHaveBeenCalledWith({ to: "/login" });
  });

  it("hides admin content from regular users", () => {
    const navigate = vi.fn();
    mockedUseNavigate.mockReturnValue(navigate);
    mockedUseAuth.mockReturnValue({
      user: { id: "1", name: "Sam", email: "sam@example.com", role: "user" },
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    });
    const { queryByText } = render(
      <ProtectedRoute adminOnly>
        <p>admin content</p>
      </ProtectedRoute>,
    );
    expect(queryByText("admin content")).not.toBeInTheDocument();
    expect(navigate).toHaveBeenCalledWith({ to: "/" });
  });
});
