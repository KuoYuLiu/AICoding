using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long[][] multiply(long[][] a, long[][] b) {
        int r = a.Length, k = a[0].Length, c = b[0].Length;
        if (k != b.Length) throw new ArgumentException("size mismatch: " + r + "x" + k + " * " + b.Length + "x" + c);
        long[][] m = new long[r][];
        for (int i = 0; i < r; i++) {
            m[i] = new long[c];
            for (int j = 0; j < c; j++)
                for (int t = 0; t < k; t++) m[i][j] += a[i][t] * b[t][j];
        }
        return m;
    }

    static void Main()
    {
        int k = int.Parse(Console.ReadLine());
        long[][][] ms = new long[k][][];
        for (int n = 0; n < k; n++) {
            int r = int.Parse(Console.ReadLine().Split()[0]);
            ms[n] = new long[r][];
            for (int i = 0; i < r; i++) ms[n][i] = Console.ReadLine().Split().Select(long.Parse).ToArray();
        }
        try {
            long[][] res = ms[0];
            for (int i = 1; i < k; i++) res = multiply(res, ms[i]);
            foreach (long[] row in res) Console.WriteLine(string.Join(" ", row));
        } catch (ArgumentException e) {
            Console.WriteLine(e.Message);
        }
    }
}
