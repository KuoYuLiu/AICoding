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
        int[][] g = ReadGrid(rc[0]);
        int[] ij = ReadInts();
        int best = g[0][0];
        foreach (int[] row in g)
            foreach (int x in row) best = Math.Max(best, x);
        Console.WriteLine(g[ij[0] - 1][ij[1] - 1]);
        Console.WriteLine(best);
    }
}
