using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void checkAge(int age) {
        if (age < 0 || age > 150) throw new ArgumentException("invalid age: " + age);
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            int age = int.Parse(t);
            try {
                checkAge(age);
                Console.WriteLine("ok " + age);
            } catch (ArgumentException e) {
                Console.WriteLine(e.Message);
            }
        }
    }
}
