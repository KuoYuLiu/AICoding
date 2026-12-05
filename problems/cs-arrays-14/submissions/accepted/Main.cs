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
        int v = int.Parse(Console.ReadLine()), len = 0;
        for (int i = 0; i < a.Length; i++)
            if (a[i] != v) a[len++] = a[i];
        Console.WriteLine(len == 0 ? "empty" : string.Join(" ", a.Take(len)));
        Console.WriteLine(len);
    }
}
