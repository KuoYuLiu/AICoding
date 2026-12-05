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
        int[] t = ReadInts();
        int hi = 0, lo = 0;
        for (int i = 1; i < 7; i++) {
            if (t[i] > t[hi]) hi = i;
            if (t[i] < t[lo]) lo = i;
        }
        Console.WriteLine((hi + 1) + " " + (t[hi] - t[lo]));
    }
}
