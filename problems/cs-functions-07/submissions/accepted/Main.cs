using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int addTen(int x) {
        x += 10;
        return x;
    }

    static void Main()
    {
        int a = int.Parse(Console.ReadLine());
        int b = addTen(a);
        Console.WriteLine(a + " " + b);
    }
}
