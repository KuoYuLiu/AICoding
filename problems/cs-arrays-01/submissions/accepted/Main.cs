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
        int[] a = ReadInts();
        var parts = new List<int>();
        for (int i = a.Length - 1; i >= 0; i--) parts.Add(a[i]);
        Console.WriteLine(string.Join(" ", parts));
    }
}
