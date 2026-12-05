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
        int bi = 0, bj = 1;
        for (int i = 0; i < a.Length; i++)
            for (int j = i + 1; j < a.Length; j++)
                if (Math.Abs(a[i] - a[j]) < Math.Abs(a[bi] - a[bj])) {
                    bi = i;
                    bj = j;
                }
        Console.WriteLine(Math.Min(a[bi], a[bj]) + " " + Math.Max(a[bi], a[bj]));
    }
}
