using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int w = int.Parse(Console.ReadLine());
        string title = Console.ReadLine();
        if (title.Length > w) title = title.Substring(0, w);
        Console.WriteLine(new string('=', w));
        Console.WriteLine(new string(' ', (w - title.Length) / 2) + title);
        Console.WriteLine(new string('=', w));
    }
}
