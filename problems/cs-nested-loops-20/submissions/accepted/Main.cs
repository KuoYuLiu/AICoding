using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] rc = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int r = rc[0], c = rc[1], best = 0;
        int[][] g = new int[r][];
        for (int i = 0; i < r; i++) g[i] = Console.ReadLine().Split().Select(int.Parse).ToArray();
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                for (int k = 1; i + k <= r && j + k <= c; k++) {
                    bool ok = true;
                    for (int x = i; x < i + k && ok; x++)
                        for (int y = j; y < j + k; y++)
                            if (g[x][y] == 0) {
                                ok = false;
                                break;
                            }
                    if (!ok) break;
                    best = Math.Max(best, k);
                }
        Console.WriteLine(best);
    }
}
