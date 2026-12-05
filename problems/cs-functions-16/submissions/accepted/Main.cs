using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int indexOf(int[] a, int v) {
        for (int i = 0; i < a.Length; i++)
            if (a[i] == v) return i;
        return -1;
    }

    static void reverseAll(int[] a) {
        for (int i = 0, j = a.Length - 1; i < j; i++, j--) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
    }

    static int countIf(int[] a, int lo, int hi) {
        int c = 0;
        foreach (int x in a)
            if (x >= lo && x <= hi) c++;
        return c;
    }

    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int[] q = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.WriteLine(indexOf(a, q[0]));
        reverseAll(a);
        Console.WriteLine(string.Join(" ", a));
        Console.WriteLine(countIf(a, q[1], q[2]));
    }
}
