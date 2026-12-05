using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        int price = int.Parse(p[0]), paid = int.Parse(p[1]);
        int change = paid - price, left = change;
        int c100 = left / 100; left %= 100;
        int c50 = left / 50; left %= 50;
        int c10 = left / 10; left %= 10;
        int c5 = left / 5; left %= 5;
        Console.WriteLine($"{change} {c100} {c50} {c10} {c5} {left}");
    }
}
