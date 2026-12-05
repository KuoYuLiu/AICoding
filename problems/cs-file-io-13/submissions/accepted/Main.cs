using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static int readBest() {
        return File.Exists("best.txt") ? int.Parse(File.ReadAllText("best.txt").Trim()) : 0;
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            int s = int.Parse(t), best = readBest();
            if (s > best) {
                File.WriteAllText("best.txt", s + "\n");
                Console.WriteLine("new record " + s);
            } else {
                Console.WriteLine("keep " + best);
            }
        }
    }
}
