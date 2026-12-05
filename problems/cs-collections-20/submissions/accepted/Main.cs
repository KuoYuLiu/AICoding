using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var course = new SortedDictionary<string, SortedSet<string>>(StringComparer.Ordinal);
        var student = new SortedDictionary<string, SortedSet<string>>(StringComparer.Ordinal);
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            if (!course.ContainsKey(p[1])) course[p[1]] = new SortedSet<string>(StringComparer.Ordinal);
            if (!student.ContainsKey(p[0])) student[p[0]] = new SortedSet<string>(StringComparer.Ordinal);
            course[p[1]].Add(p[0]);
            student[p[0]].Add(p[1]);
        }
        foreach (var kv in course)
            Console.WriteLine(kv.Key + " " + kv.Value.Count + ": " + string.Join(" ", kv.Value));
        string top = "";
        int most = 0;
        foreach (var kv in student)
            if (kv.Value.Count > most) {
                most = kv.Value.Count;
                top = kv.Key;
            }
        Console.WriteLine(top + " " + most);
    }
}
