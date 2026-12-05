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
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        int per = 0;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                if (g[i][j] == 0) continue;
                for (int d = 0; d < 4; d++) {
                    int x = i + dr[d], y = j + dc[d];
                    if (x < 0 || x >= r || y < 0 || y >= c || g[x][y] == 0) per++;
                }
            }
        Console.WriteLine(per);
    }
}
