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
        int[,] g = new int[rc[0], rc[1]];
        for (int i = 0; i < rc[0]; i++) {
            int[] row = ReadInts();
            for (int j = 0; j < rc[1]; j++) g[i, j] = row[j];
        }
        for (int i = 0; i < rc[0]; i++) {
            for (int j = 0; j < rc[1]; j++) Console.Write((j > 0 ? " " : "") + g[i, j]);
            Console.WriteLine();
        }
    }
}
