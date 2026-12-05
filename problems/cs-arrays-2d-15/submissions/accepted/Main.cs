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
        int r = p[0], c = p[1], h = p[2], w = p[3];
        int[][] g = ReadGrid(r);
        int best = int.MinValue, bi = 0, bj = 0;
        for (int i = 0; i + h <= r; i++)
            for (int j = 0; j + w <= c; j++) {
                int s = 0;
                for (int x = i; x < i + h; x++)
                    for (int y = j; y < j + w; y++) s += g[x][y];
                if (s > best) {
                    best = s;
                    bi = i;
                    bj = j;
                }
            }
        Console.WriteLine(best + " " + (bi + 1) + " " + (bj + 1));
    }
}
