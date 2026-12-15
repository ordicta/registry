struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn scanValue_0( i_0 : i32,  stage_0 : i32) -> f32
{
    var _S2 : i32 = (i32(1) << (u32(stage_0)));
    var k_0 : i32 = i32(0);
    var sum_0 : f32 = 0.0f;
    loop
    {
        if((k_0 < i32(32)))
        {
        }
        else
        {
            break;
        }
        var _S3 : bool;
        if((k_0 <= i_0))
        {
            _S3 = (k_0 > (i_0 - _S2));
        }
        else
        {
            _S3 = false;
        }
        if(_S3)
        {
            sum_0 = sum_0 + (0.20000000298023224f + 0.80000001192092896f * hash21_0(vec2<f32>(f32(k_0), 7.0f)));
        }
        k_0 = k_0 + i32(1);
    }
    return sum_0;
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = fragCoord_0 / res_0;
    var stage_1 : i32 = i32(floor(modf1_0(time_1 * 0.69999998807907104f, 8.0f)));
    const col_0 : vec3<f32> = vec3<f32>(0.059999998658895493f, 0.070000000298023224f, 0.10000000149011612f);
    var _S4 : f32 = uv_0.x;
    var _S5 : f32 = _S4 * 32.0f;
    var i_1 : i32 = i32(floor(_S5));
    var fx_0 : f32 = fract(_S5);
    var src_0 : bool;
    if((fx_0 < 0.11999999731779099f))
    {
        src_0 = true;
    }
    else
    {
        src_0 = (fx_0 > 0.87999999523162842f);
    }
    if(src_0)
    {
        return vec4<f32>(col_0, 1.0f);
    }
    var _S6 : f32 = uv_0.y;
    var col_1 : vec3<f32>;
    if((_S6 > 0.56000000238418579f))
    {
        var y_1 : f32 = (_S6 - 0.57999998331069946f) / 0.37999999523162842f;
        if((y_1 < (scanValue_0(i_1, i32(0)) * 0.37999999523162842f / 0.37999999523162842f)))
        {
            src_0 = (y_1 > 0.0f);
        }
        else
        {
            src_0 = false;
        }
        if(src_0)
        {
            col_1 = vec3<f32>(0.34999999403953552f, 0.64999997615814209f, 0.94999998807907104f);
        }
        else
        {
            col_1 = col_0;
        }
    }
    else
    {
        if((_S6 < 0.5f))
        {
            src_0 = (_S6 > 0.059999998658895493f);
        }
        else
        {
            src_0 = false;
        }
        if(src_0)
        {
            if((((_S6 - 0.079999998211860657f) / 0.40000000596046448f) < (scanValue_0(i_1, stage_1) / 17.0f)))
            {
                var _S7 : bool = (stage_1 > i32(0));
                var off_0 : i32;
                if(_S7)
                {
                    off_0 = (i32(1) << (u32(stage_1 - i32(1))));
                }
                else
                {
                    off_0 = i32(0);
                }
                if(_S7)
                {
                    var _S8 : i32 = i_1 % (off_0 * i32(2));
                    src_0 = (_S8 >= off_0);
                }
                else
                {
                    src_0 = false;
                }
                if(src_0)
                {
                    col_1 = vec3<f32>(0.94999998807907104f, 0.60000002384185791f, 0.20000000298023224f);
                }
                else
                {
                    col_1 = vec3<f32>(0.34999999403953552f, 0.85000002384185791f, 0.55000001192092896f);
                }
            }
            else
            {
                col_1 = col_0;
            }
        }
        else
        {
            col_1 = col_0;
        }
    }
    if(((abs(_S6 - 0.52999997138977051f)) < 0.0040000001899898052f))
    {
        col_1 = vec3<f32>(0.30000001192092896f, 0.30000001192092896f, 0.34999999403953552f);
    }
    var prog_0 : f32 = f32(stage_1) / 5.0f;
    if((_S6 < 0.035000000149011612f))
    {
        if((_S4 < prog_0))
        {
            col_1 = vec3<f32>(0.94999998807907104f, 0.75f, 0.30000001192092896f);
        }
        else
        {
            col_1 = vec3<f32>(0.15000000596046448f, 0.15000000596046448f, 0.18000000715255737f);
        }
    }
    return vec4<f32>(col_1, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S9 : f32 = pos_0.x;
    var _S10 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S10 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    var _S11 : vec4<f32> = shade_0(vec2<f32>(_S9, _S10), u_0.resolution_0, u_0.time_0);
    var _S12 : pixelOutput_0 = pixelOutput_0( _S11 );
    return _S12;
}

