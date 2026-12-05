using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string name = Console.ReadLine().Trim();
        int age = int.Parse(Console.ReadLine());
        Console.WriteLine(name + " will be " + (age + 1) + " next year");
    }
}
