using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int fill(char[][] m, int x, int y) {
        if (x < 0 || x >= m.Length || y < 0 || y >= m[0].Length || m[x][y] != '.') return 0;
        m[x][y] = '*';
        return 1 + fill(m, x + 1, y) + fill(m, x - 1, y) + fill(m, x, y + 1) + fill(m, x, y - 1);
    }

    static void Main()
    {
        int r = int.Parse(Console.ReadLine().Split()[0]);
        char[][] m = new char[r][];
        for (int i = 0; i < r; i++) m[i] = Console.ReadLine().Trim().ToCharArray();
        int[] s = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = fill(m, s[0] - 1, s[1] - 1);
        foreach (char[] row in m) Console.WriteLine(new string(row));
        Console.WriteLine(n);
    }
}
