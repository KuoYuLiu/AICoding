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
        int[,] t = new int[rc[1], rc[0]];
        for (int i = 0; i < rc[0]; i++)
            for (int j = 0; j < rc[1]; j++) t[j, i] = g[i][j];
        for (int j = 0; j < rc[1]; j++) {
            for (int i = 0; i < rc[0]; i++) Console.Write((i > 0 ? " " : "") + t[j, i]);
            Console.WriteLine();
        }
    }
}
