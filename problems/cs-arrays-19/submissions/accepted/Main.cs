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
        int k = int.Parse(Console.ReadLine().Split()[1]);
        int[] a = ReadInts();
        long s = 0;
        for (int i = 0; i < k; i++) s += a[i];
        long best = s;
        int pos = 1;
        for (int i = k; i < a.Length; i++) {
            s += a[i] - a[i - k];
            if (s > best) {
                best = s;
                pos = i - k + 2;
            }
        }
        Console.WriteLine(best + " " + pos);
    }
}
