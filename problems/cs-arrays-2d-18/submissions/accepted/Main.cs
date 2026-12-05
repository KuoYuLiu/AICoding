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
        int[][] g = ReadGrid(9);
        bool ok = true;
        for (int k = 0; k < 9; k++) {
            bool[] row = new bool[10], col = new bool[10], box = new bool[10];
            for (int t = 0; t < 9; t++) {
                int a = g[k][t], b = g[t][k], c = g[k / 3 * 3 + t / 3][k % 3 * 3 + t % 3];
                if (row[a] || col[b] || box[c]) ok = false;
                row[a] = col[b] = box[c] = true;
            }
        }
        Console.WriteLine(ok ? "valid" : "invalid");
    }
}
