using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        File.WriteAllText("save.txt", Console.ReadLine().Trim() + "\n");
        long[] ch = Console.ReadLine().Split().Select(long.Parse).ToArray();
        string[] p = File.ReadAllText("save.txt").Trim().Split(' ');
        long[] v = p.Skip(1).Select(long.Parse).ToArray();
        v[0] += ch[0];
        v[1] = Math.Max(0, v[1] + ch[1]);
        v[1 + ch[2]] += ch[3];
        File.WriteAllText("save.txt", p[0] + " " + string.Join(" ", v) + "\n");
        Console.WriteLine(File.ReadAllText("save.txt").TrimEnd('\n'));
    }
}
