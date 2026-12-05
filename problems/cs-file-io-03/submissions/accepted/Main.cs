using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++) File.AppendAllText("log.txt", Console.ReadLine() + "\n");
        string[] content = File.ReadAllLines("log.txt");
        foreach (string line in content) Console.WriteLine(line);
        Console.WriteLine(content.Length);
    }
}
