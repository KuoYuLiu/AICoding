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
        int[] lr = ReadInts();
        for (int i = lr[0] - 1, j = lr[1] - 1; i < j; i++, j--) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
        Console.WriteLine(string.Join(" ", a));
    }
}
