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
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                if (m[i][j] == '#') {
                    Console.Write('#');
                    continue;
                }
                int k = 0;
                for (int d = 0; d < 4; d++) {
                    int x = i + dr[d], y = j + dc[d];
                    if (x >= 0 && x < r && y >= 0 && y < c && m[x][y] == '#') k++;
                }
                Console.Write(k);
            }
            Console.WriteLine();
        }
    }
}
