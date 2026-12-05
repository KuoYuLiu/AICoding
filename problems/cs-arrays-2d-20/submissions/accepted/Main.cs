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
        int[] p = ReadInts();
        int r = p[0], c = p[1], k = p[2];
        int[][] g = ReadGrid(r);
        for (int i = 0; i < r; i += k) {
            var row = new List<int>();
            for (int j = 0; j < c; j += k) {
                int s = 0;
                for (int x = i; x < i + k; x++)
                    for (int y = j; y < j + k; y++) s += g[x][y];
                row.Add(s / (k * k));
            }
            Console.WriteLine(string.Join(" ", row));
        }
    }
}
