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
        int[] nm = ReadInts();
        int n = nm[0], m = nm[1];
        int[][] g = ReadGrid(n);
        for (int i = 0; i < n; i++) Console.WriteLine(g[i].Sum());
        var avg = new List<string>();
        for (int j = 0; j < m; j++) {
            int s = 0;
            for (int i = 0; i < n; i++) s += g[i][j];
            avg.Add(((double)s / n).ToString("F1"));
        }
        Console.WriteLine(string.Join(" ", avg));
    }
}
