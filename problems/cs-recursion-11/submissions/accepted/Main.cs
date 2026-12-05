using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int moves = 0;

    static void hanoi(int n, char from, char via, char to) {
        if (n == 0) return;
        hanoi(n - 1, from, to, via);
        Console.WriteLine($"{n}: {from} -> {to}");
        moves++;
        hanoi(n - 1, via, from, to);
    }

    static void Main()
    {
        hanoi(int.Parse(Console.ReadLine()), 'A', 'B', 'C');
        Console.WriteLine(moves);
    }
}
