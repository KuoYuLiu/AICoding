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
        int r = ReadInts()[0];
        int[][] a = ReadGrid(r), b = ReadGrid(r);
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < a[i].Length; j++) a[i][j] += b[i][j];
            Console.WriteLine(string.Join(" ", a[i]));
        }
    }
}
