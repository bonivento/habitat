// Recorta el objeto de una foto de estudio (fondo liso) con el "recorte de objeto" de macOS (Vision), sin servicio externo.
// uso: swift fonte/recorta.swift <entrada.png> <saida.png>
// Sale un PNG con alfa del tamaño de la entrada, solo con el objeto en primer plano.
import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count == 3 else { print("uso: swift recorta.swift <entrada.png> <saida.png>"); exit(2) }
let entrada = URL(fileURLWithPath: args[1]), saida = URL(fileURLWithPath: args[2])

guard let fonte = CGImageSourceCreateWithURL(entrada as CFURL, nil),
      let imagem = CGImageSourceCreateImageAtIndex(fonte, 0, nil) else { print("no se abrió \(entrada.path)"); exit(1) }

let pedido = VNGenerateForegroundInstanceMaskRequest()
let manipulador = VNImageRequestHandler(cgImage: imagem, options: [:])
do { try manipulador.perform([pedido]) } catch { print("Vision falló: \(error)"); exit(1) }
guard let resultado = pedido.results?.first else { print("ningún objeto en \(entrada.lastPathComponent)"); exit(1) }

do {
  let recorte = try resultado.generateMaskedImage(ofInstances: resultado.allInstances, from: manipulador, croppedToInstancesExtent: false)
  let ci = CIImage(cvPixelBuffer: recorte)
  let ctx = CIContext()
  guard let cg = ctx.createCGImage(ci, from: ci.extent, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!) else { print("sin imagen"); exit(1) }
  guard let destino = CGImageDestinationCreateWithURL(saida as CFURL, UTType.png.identifier as CFString, 1, nil) else { exit(1) }
  CGImageDestinationAddImage(destino, cg, nil)
  CGImageDestinationFinalize(destino)
  print("ok \(saida.path) \(cg.width)x\(cg.height)")
} catch { print("la máscara falló: \(error)"); exit(1) }
