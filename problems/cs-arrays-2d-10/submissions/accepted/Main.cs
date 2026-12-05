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
        int[] rkc = ReadInts();
        int r = rkc[0], k = rkc[1], c = rkc[2];
        int[][] a = ReadGrid(r), b = ReadGrid(k);
        for (int i = 0; i < r; i++) {
            int[] row = new int[c];
            for (int j = 0; j < c; j++)
                for (int t = 0; t < k; t++) row[j] += a[i][t] * b[t][j];
            Console.WriteLine(string.Join(" ", row));
        }
    }
}
