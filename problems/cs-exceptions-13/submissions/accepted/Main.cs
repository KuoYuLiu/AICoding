using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int[] data;
    static int size = 0;

    static void push(int x) {
        if (size == data.Length) throw new InvalidOperationException("stack full");
        data[size++] = x;
    }

    static int top() {
        if (size == 0) throw new InvalidOperationException("stack empty");
        return data[size - 1];
    }

    static int pop() {
        int v = top();
        size--;
        return v;
    }

    static void Main()
    {
        string[] first = Console.ReadLine().Split();
        data = new int[int.Parse(first[0])];
        int q = int.Parse(first[1]);
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            try {
                if (p[0] == "push") push(int.Parse(p[1]));
                else if (p[0] == "pop") Console.WriteLine(pop());
                else Console.WriteLine(top());
            } catch (InvalidOperationException e) {
                Console.WriteLine(e.Message);
            }
        }
        Console.WriteLine(size == 0 ? "empty" : string.Join(" ", data.Take(size)));
    }
}
