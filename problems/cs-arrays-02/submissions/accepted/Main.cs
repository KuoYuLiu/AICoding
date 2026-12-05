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
        int k = int.Parse(Console.ReadLine());
        if (k >= 1 && k <= a.Length) Console.WriteLine(a[k - 1]);
        else Console.WriteLine("out of range");
    }
}
