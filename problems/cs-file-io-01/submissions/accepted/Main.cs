using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        string text = Console.ReadLine();
        File.WriteAllText("note.txt", text + "\n");
        string[] content = File.ReadAllLines("note.txt");
        Console.WriteLine(content[0]);
    }
}
