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
        Console.ReadLine();
        int[] a = ReadInts(), b = ReadInts();
        int n = a.Length, m = b.Length;
        int[] c = new int[n + m];
        int i = 0, j = 0, k = 0;
        while (i < n || j < m) {
            if (j >= m || (i < n && a[i] <= b[j])) c[k++] = a[i++];
            else c[k++] = b[j++];
        }
        Console.WriteLine(string.Join(" ", c));
    }
}
