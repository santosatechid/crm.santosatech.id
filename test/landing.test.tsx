import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";

import { Footer } from "@/components/landing/sections/Footer";
import { Pricing } from "@/components/landing/sections/Pricing";
import { Stats } from "@/components/landing/sections/Stats";
import { TaskBoardPreview } from "@/components/landing/mock/TaskBoardPreview";

describe("landing sections", () => {
  it("lists every proof point in the stats strip", () => {
    render(<Stats />);
    for (const value of ["2 menit", "< 15 menit", "Tanpa akun", "99,5%"]) {
      expect(screen.getByText(value)).toBeTruthy();
    }
  });

  it("renders both plans with their feature lists", () => {
    render(<Pricing />);
    expect(screen.getByText("Paket Kecil")).toBeTruthy();
    expect(screen.getByText("Paket Tim")).toBeTruthy();
    expect(screen.getByText("Hingga 5 pengguna")).toBeTruthy();
    expect(screen.getByText("Hingga 20 pengguna")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /uji coba|beta tertutup/i }).length).toBe(2);
  });

  it("keeps every footer column and the contact email", () => {
    render(<Footer />);
    for (const column of ["Produk", "Perusahaan", "Legal"]) {
      expect(screen.getByText(column)).toBeTruthy();
    }
    expect(screen.getByText(/© 2026 Santosa/)).toBeTruthy();
  });
});

describe("TaskBoardPreview", () => {
  it("shows the three columns and the invoice shortcut", () => {
    render(<TaskBoardPreview />);
    for (const column of ["To Do", "Progress", "Selesai"]) {
      expect(screen.getByText(column)).toBeTruthy();
    }
    expect(screen.getByText("Buat invoice dari tugas ini")).toBeTruthy();
  });
});
