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
        int[][] g = ReadGrid(rc[0]);
        for (int i = 0; i < rc[0]; i++) {
            int s = 0;
            for (int j = 0; j < rc[1]; j++) s += g[i][j];
            Console.WriteLine(s);
        }
    }
}
