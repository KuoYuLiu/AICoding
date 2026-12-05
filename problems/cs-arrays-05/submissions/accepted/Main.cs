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
        long k = long.Parse(Console.ReadLine().Split()[1]);
        int[] a = ReadInts();
        int n = a.Length;
        int[] b = new int[n];
        for (int i = 0; i < n; i++) b[(i + k) % n] = a[i];
        Console.WriteLine(string.Join(" ", b));
    }
}
