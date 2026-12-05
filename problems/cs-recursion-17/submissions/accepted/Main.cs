using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int n, solutions = 0;
    static int[] col, first;

    static bool safe(int row, int c) {
        for (int r = 0; r < row; r++)
            if (col[r] == c || Math.Abs(col[r] - c) == row - r) return false;
        return true;
    }

    static void place(int row) {
        if (row == n) {
            if (solutions == 0) first = (int[])col.Clone();
            solutions++;
            return;
        }
        for (int c = 0; c < n; c++)
            if (safe(row, c)) {
                col[row] = c;
                place(row + 1);
            }
    }

    static void Main()
    {
        n = int.Parse(Console.ReadLine());
        col = new int[n];
        place(0);
        Console.WriteLine(solutions);
        Console.WriteLine(solutions == 0 ? "none" : string.Join(" ", first.Select(c => c + 1)));
    }
}
