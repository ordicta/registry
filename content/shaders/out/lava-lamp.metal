#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float _S1 = res_0.y;
    float2 _S2 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(_S1) ;
    int i_0 = int(0);
    float f_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(7))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float r_0 = 0.11999999731779099f + 0.05000000074505806f * sin(fi_0 * 1.7000000476837158f);
        float2 _S3 = _S2 - float2(sin(fi_0 * 2.0999999046325684f) * 0.60000002384185791f, sin(time_0 * (0.30000001192092896f + fi_0 * 0.070000000298023224f) + fi_0) * 0.80000001192092896f);
        float f_1 = f_0 + r_0 * r_0 / dot(_S3, _S3);
        i_0 = i_0 + int(1);
        f_0 = f_1;
    }
    return float4(mix(mix(float3(0.20000000298023224f, 0.019999999552965164f, 0.10000000149011612f), float3(0.05000000074505806f, 0.0f, 0.15000000596046448f), float3((fragCoord_0.y / _S1)) ), mix(float3(1.0f, 0.34999999403953552f, 0.10000000149011612f), float3(1.0f, 0.80000001192092896f, 0.20000000298023224f), float3(saturate(f_0 - 1.0f)) ), float3(smoothstep(0.94999998807907104f, 1.0499999523162842f, f_0)) ) + float3(0.60000002384185791f, 0.15000000596046448f, 0.05000000074505806f) * float3(smoothstep(0.40000000596046448f, 1.0f, f_0))  * float3(0.30000001192092896f) , 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S4 = pos_0.x;
    float _S5;
    if((u_1->flipY_0) > 0.5f)
    {
        _S5 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    pixelOutput_0 _S6 = { shade_0(float2(_S4, _S5), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S6;
}

