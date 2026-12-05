using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        string line = "";
        for (int i = n; i >= 1; i--) line += i + (i > 1 ? " " : "");
        Console.WriteLine(line);
        Console.WriteLine("Go!");
    }
}
