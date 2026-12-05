using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var input = new List<string>();
        for (int i = 0; i < n; i++) input.Add(Console.ReadLine());
        File.WriteAllLines("text.txt", input);
        int lineCount = 0, words = 0, chars = 0;
        foreach (string line in File.ReadAllLines("text.txt")) {
            lineCount++;
            chars += line.Length;
            words += line.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries).Length;
        }
        Console.WriteLine(lineCount + " " + words + " " + chars);
    }
}
