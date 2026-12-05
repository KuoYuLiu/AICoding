using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string w = Console.ReadLine().Trim();
        string border = new string('*', w.Length + 4);
        Console.WriteLine(border);
        Console.WriteLine("* " + w + " *");
        Console.WriteLine(border);
    }
}
