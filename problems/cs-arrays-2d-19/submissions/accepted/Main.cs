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
        string[] m = new string[r];
        for (int i = 0; i < r; i++) m[i] = Console.ReadLine().Trim();
        int[,] dist = new int[r, c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) dist[i, j] = -1;
        int[] qx = new int[r * c], qy = new int[r * c];
        int head = 0, tail = 0;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                if (m[i][j] == 'S') {
                    dist[i, j] = 0;
                    qx[tail] = i;
                    qy[tail++] = j;
                }
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        int ans = -1;
        while (head < tail) {
            int x = qx[head], y = qy[head++];
            if (m[x][y] == 'E') {
                ans = dist[x, y];
                break;
            }
            for (int d = 0; d < 4; d++) {
                int nx = x + dr[d], ny = y + dc[d];
                if (nx >= 0 && nx < r && ny >= 0 && ny < c && m[nx][ny] != '#' && dist[nx, ny] == -1) {
                    dist[nx, ny] = dist[x, y] + 1;
                    qx[tail] = nx;
                    qy[tail++] = ny;
                }
            }
        }
        Console.WriteLine(ans);
    }
}
