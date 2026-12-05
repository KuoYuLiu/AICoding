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
        int[] st = new int[a.Length];
        int top = 0;
        foreach (int x in a) {
            if (top > 0 && st[top - 1] == x) top--;
            else st[top++] = x;
        }
        Console.WriteLine(top == 0 ? "empty" : string.Join(" ", st.Take(top)));
    }
}
