using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int[] ReadInts() {
        return Console.ReadLine().Split().Select(int.Parse).ToArray();
    }

    static void Main()
    {
        int[] rc = ReadInts();
        int r = rc[0], c = rc[1];
        int[][] g = new int[r][];
        for (int i = 0; i < r; i++) g[i] = new int[c];
        int[] dr = { 0, 1, 0, -1 }, dc = { 1, 0, -1, 0 };
        int x = 0, y = 0, d = 0;
        for (int v = 1; v <= r * c; v++) {
            g[x][y] = v;
            int nx = x + dr[d], ny = y + dc[d];
            if (nx < 0 || nx >= r || ny < 0 || ny >= c || g[nx][ny] != 0) {
                d = (d + 1) % 4;
                nx = x + dr[d];
                ny = y + dc[d];
            }
            x = nx;
            y = ny;
        }
        foreach (int[] row in g) Console.WriteLine(string.Join(" ", row));
    }
}
