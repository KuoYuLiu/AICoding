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
        int n = int.Parse(Console.ReadLine());
        int[][] g = ReadGrid(n);
        int d1 = 0, d2 = 0;
        for (int i = 0; i < n; i++) {
            d1 += g[i][i];
            d2 += g[i][n - 1 - i];
        }
        Console.WriteLine(d1 + " " + d2);
    }
}
