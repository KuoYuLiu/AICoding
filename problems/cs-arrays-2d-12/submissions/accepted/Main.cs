using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int[] ReadInts() {
        return Console.ReadLine().Split().Select(int.Parse).ToArray();
    }

    static int[][] ReadGrid(int r) {
        int[][] g = new int[r][];
        for (int i = 0; i < r; i++) g[i] = ReadInts();
        return g;
    }

    static void Main()
    {
        int[] rc = ReadInts();
        int r = rc[0], c = rc[1];
        int[][] g = ReadGrid(r);
        bool found = false;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                bool ok = true;
                for (int k = 0; k < c; k++)
                    if (g[i][k] > g[i][j]) ok = false;
                for (int k = 0; k < r; k++)
                    if (g[k][j] < g[i][j]) ok = false;
                if (ok) {
                    Console.WriteLine((i + 1) + " " + (j + 1) + " " + g[i][j]);
                    found = true;
                }
            }
        if (!found) Console.WriteLine("none");
    }
}
