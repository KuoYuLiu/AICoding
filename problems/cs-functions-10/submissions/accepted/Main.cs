using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int sum(int[] a) {
        int s = 0;
        foreach (int x in a) s += x;
        return s;
    }

    static double average(int[] a) {
        return (double)sum(a) / a.Length;
    }

    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.WriteLine(sum(a) + " " + average(a).ToString("F2"));
    }
}
