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
        int[] p = ReadInts();
        int r = p[0], c = p[1], gen = p[2];
        char[][] m = new char[r][];
        for (int i = 0; i < r; i++) m[i] = Console.ReadLine().Trim().ToCharArray();
        for (int t = 0; t < gen; t++) {
            char[][] nxt = new char[r][];
            for (int i = 0; i < r; i++) {
                nxt[i] = new char[c];
                for (int j = 0; j < c; j++) {
                    int k = 0;
                    for (int di = -1; di <= 1; di++)
                        for (int dj = -1; dj <= 1; dj++) {
                            int x = i + di, y = j + dj;
                            if ((di != 0 || dj != 0) && x >= 0 && x < r && y >= 0 && y < c && m[x][y] == '#') k++;
                        }
                    if (m[i][j] == '#') nxt[i][j] = (k == 2 || k == 3) ? '#' : '.';
                    else nxt[i][j] = k == 3 ? '#' : '.';
                }
            }
            m = nxt;
        }
        foreach (char[] row in m) Console.WriteLine(new string(row));
    }
}
