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
        int[] s = new int[a.Length];
        int same = 0;
        for (int i = 0; i < a.Length; i++) {
            s[i] = a[i] + b[i];
            if (a[i] == b[i]) same++;
        }
        Console.WriteLine(string.Join(" ", s));
        Console.WriteLine(same);
    }
}
